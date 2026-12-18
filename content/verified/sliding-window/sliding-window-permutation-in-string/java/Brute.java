import java.io.*;
import java.util.*;

public class Brute {
    static boolean solve(String s1, String s2) {
        int m = s1.length();
        char[] target = s1.toCharArray();
        Arrays.sort(target);
        for (int i = 0; i + m <= s2.length(); i++) {
            char[] w = s2.substring(i, i + m).toCharArray();
            Arrays.sort(w);
            if (Arrays.equals(w, target)) return true;
        }
        return false;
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
            out.append(String.valueOf(solve(f[0], f[1]))).append('\n');
        }
        System.out.print(out);
    }
}
