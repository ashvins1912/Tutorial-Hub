import java.io.*;
import java.util.*;

public class Brute {
    static int solve(String s) {
        int total = 0;
        for (int i = 0; i < s.length(); i++) {
            int p = 1;
            for (int k = 0; k < s.length() - 1 - i; k++) p *= 26;
            total += (s.charAt(i) - 'A' + 1) * p;
        }
        return total;
    }

    static int[] ints(String s) {
        s = s.trim();
        if (s.isEmpty()) return new int[0];
        String[] p = s.split(",");
        int[] a = new int[p.length];
        for (int i = 0; i < p.length; i++) a[i] = Integer.parseInt(p[i].trim());
        return a;
    }

    static String format(int[] v) {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < v.length; i++) { if (i > 0) sb.append(','); sb.append(v[i]); }
        return sb.toString();
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringBuilder out = new StringBuilder();
        String line;
        while ((line = br.readLine()) != null) {
            String[] f = line.split(";", -1);
            out.append(String.valueOf(solve(f[0]))).append('\n');
        }
        System.out.print(out);
    }
}
