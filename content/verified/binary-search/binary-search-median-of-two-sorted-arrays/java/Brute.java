import java.io.*;
import java.util.*;

public class Brute {
    static int solve(int[] a, int[] b) {
        int n = a.length + b.length;
        if (n == 0) return 0;
        int[] m = new int[n];
        for (int i = 0; i < a.length; i++) m[i] = a[i];
        for (int j = 0; j < b.length; j++) m[a.length + j] = b[j];
        Arrays.sort(m);
        if (n % 2 == 1) return 2 * m[n / 2];
        return m[n / 2 - 1] + m[n / 2];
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
            out.append(String.valueOf(solve(ints(f[0]), ints(f[1])))).append('\n');
        }
        System.out.print(out);
    }
}
