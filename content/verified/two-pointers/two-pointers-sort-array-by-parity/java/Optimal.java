import java.io.*;
import java.util.*;

public class Optimal {
    static int[] solve(int[] nums) {
        int[] arr = nums.clone();
        int lo = 0, hi = arr.length - 1;
        while (lo < hi) {
            if (arr[lo] % 2 == 0) lo++;
            else if (arr[hi] % 2 != 0) hi--;
            else {
                int t = arr[lo]; arr[lo] = arr[hi]; arr[hi] = t;
                lo++; hi--;
            }
        }
        return arr;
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
            out.append(format(solve(ints(f[0])))).append('\n');
        }
        System.out.print(out);
    }
}
